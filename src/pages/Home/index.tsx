import React, { useEffect, useState } from "react";
import {
  Box,
  HStack,
  Text,
  Icon,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Container,
} from "@chakra-ui/react";
import { FaFire, FaBolt, FaTint, FaAppleAlt } from "react-icons/fa";
import NutritionCircle from "@/components/NutritionCircle";
import { MobileMenu } from "@/components/common/Navigation/MobileMenu";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const glassVariant = {
  bg: "rgba(255, 255, 255, 0.08)",
  backdropFilter: "blur(16px) saturate(180%)",
  WebkitBackdropFilter: "blur(16px) saturate(180%)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: "24px",
  boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)",
};

const Main = () => {
  // 1. Rozszerzony stan dla celów uwzględniający widełki
  const [person, setPerson] = useState({
    name: "Ładowanie...",
    calorieGoal: 2000,
    proteinGoal: 150,
    proteinMin: 135,
    proteinMax: 165,
    carbGoal: 250,
    carbMin: 225,
    carbMax: 275,
    fatGoal: 70,
    fatMin: 63,
    fatMax: 77,
  });

  // 2. Stan dla dzisiejszych statystyk
  const [todaysStats, setTodaysStats] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });

  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color,color-dodge,multiply",
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        // POBIERAMY CELE Z BACKENDU
        const userRes = await fetch("http://localhost:8000/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (userRes.ok) {
          const userData = await userRes.json();
          setPerson({
            name: userData.nickname || "User",
            calorieGoal: userData.tdee || 2000,

            // Pojedyncze cele (wciąż przydatne np. do wykresu kołowego)
            proteinGoal: userData.protein_goal_g || 150,
            carbGoal: userData.carb_goal_g || 250,
            fatGoal: userData.fat_goal_g || 70,

            // Zapisujemy nowe widełki
            proteinMin: userData.protein_min_g || 135,
            proteinMax: userData.protein_max_g || 165,
            carbMin: userData.carb_min_g || 225,
            carbMax: userData.carb_max_g || 275,
            fatMin: userData.fat_min_g || 63,
            fatMax: userData.fat_max_g || 77,
          });
        }

        // POBIERAMY DZISIEJSZE ZJEDZONE POSIŁKI
        const summaryRes = await fetch("http://localhost:8000/summary/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          setTodaysStats({
            calories: summaryData.total_kcal,
            protein: summaryData.total_proteins_g,
            carbs: summaryData.total_sugars_g, // Zmień na 'total_carbs_g', jeśli tak masz na backendzie!
            fat: summaryData.total_fat_g,
          });
        } else if (summaryRes.status === 404) {
          setTodaysStats({ calories: 0, protein: 0, carbs: 0, fat: 0 });
        }
      } catch (error) {
        console.error("Błąd podczas ładowania danych:", error);
      }
    };

    void fetchDashboardData();
  }, []);

  return (
    <Box minH="100vh" position="relative" overflow="hidden" bg="#0f0c29">
      <MotionBox
        position="fixed"
        top="-10%"
        left="-10%"
        w="120vw"
        h="120vh"
        zIndex={0}
        filter="blur(60px)"
        opacity={0.6}
        {...animatedBg}
        animate={{ x: [-20, 20, -20], y: [-20, 30, -20], rotate: [0, 5, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />

      <Container maxW="container.md" pt={12} pb="120px" position="relative" zIndex={1}>
        <MotionBox
          {...glassVariant}
          p={3}
          mb={8}
          textAlign="center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <Text
            fontSize="10px"
            fontWeight="800"
            mb={8}
            color="whiteAlpha.600"
            textTransform="uppercase"
            letterSpacing="3px"
          >
            DAILY CALORIE PROGRESS
          </Text>
          <Box py={4}>
            {/* Wykres kołowy zostawiamy na bazowych (środkowych) celach */}
            <NutritionCircle
              stats={todaysStats}
              goals={{
                calorieGoal: person.calorieGoal,
                proteinGoal: person.proteinGoal,
                fatGoal: person.fatGoal,
                carbGoal: person.carbGoal,
              }}
            />
          </Box>
        </MotionBox>

        <SimpleGrid columns={2} spacing={4}>
          <MacroCard
            label="Białko"
            value={`${Math.round(todaysStats.protein)} / ${person.proteinMin}-${person.proteinMax}g`}
            icon={FaBolt}
            color="#00E5FF"
          />
          <MacroCard
            label="Węgle"
            value={`${Math.round(todaysStats.carbs)} / ${person.carbMin}-${person.carbMax}g`}
            icon={FaAppleAlt}
            color="#FF9100"
          />
          <MacroCard
            label="Tłuszcz"
            value={`${Math.round(todaysStats.fat)} / ${person.fatMin}-${person.fatMax}g`}
            icon={FaFire}
            color="#F50057"
          />
          <MacroCard
            label="Woda"
            value="0.0 / 2.0L"
            icon={FaTint}
            color="#c3e060"
          />
        </SimpleGrid>
      </Container>
      <MobileMenu />
    </Box>
  );
};

const MacroCard = ({ label, value, icon, color }: any) => (
  <MotionBox
    {...glassVariant}
    p={5}
    display="flex"
    alignItems="center"
    whileHover={{ y: -5, backgroundColor: "rgba(255, 255, 255, 0.12)" }}
    transition={{ duration: 0.2 }}
  >
    <HStack spacing={4}>
      <Icon
        as={icon}
        color={color}
        w={5}
        h={5}
        filter={`drop-shadow(0 0 10px ${color}44)`}
      />
      <Stat>
        <StatLabel
          fontSize="10px"
          fontWeight="800"
          color="whiteAlpha.500"
          textTransform="uppercase"
          letterSpacing="1px"
        >
          {label}
        </StatLabel>
        <StatNumber fontSize="sm" color="white" fontWeight="700">
          {value}
        </StatNumber>
      </Stat>
    </HStack>
  </MotionBox>
);

export default Main;